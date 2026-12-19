import type {ElementType, ReactElement} from 'react';

import {act, render} from '@testing-library/react';

/**
 * A `react-test-renderer`-shaped API on top of `@testing-library/react`.
 *
 * `react-test-renderer` is deprecated (it prints a deprecation warning from every
 * `create()` call), but Testing Library alone cannot replace it here: these specs
 * assert on the props React passes to *components* - `findByType(Graphics).props.series`
 * and friends - which is exactly what this library is about, and RTL only ever exposes
 * the resulting DOM.
 *
 * So rendering, `act()` wrapping and cleanup are delegated to RTL, while the queryable
 * tree below is rebuilt from React's fiber tree, which carries both the host elements
 * and the composite components with their current props.
 */

// Fiber tags that become test instances - mirrors `validWrapperTypes` in
// react-test-renderer, plus the two react-dom-only host tags.
const HOST_ROOT = 3;
const HOST_TEXT = 6;
const instanceTags = new Set([
    0, // FunctionComponent
    1, // ClassComponent
    HOST_ROOT,
    5, // HostComponent
    11, // ForwardRef
    14, // MemoComponent
    15, // SimpleMemoComponent
    26, // HostHoistable
    27 // HostSingleton
]);

interface Fiber {
    tag: number;
    type: ElementType | string | null;
    stateNode: unknown;
    memoizedProps: Record<string, any> | null;
    child: Fiber | null;
    sibling: Fiber | null;
    return: Fiber | null;
    alternate: Fiber | null;
}

interface FiberRoot {
    current: Fiber;
}

export interface ReactTestInstance {
    readonly type: ElementType | string | null;
    readonly props: Record<string, any>;
    readonly parent: ReactTestInstance | null;
    readonly children: (ReactTestInstance | string)[];

    find(predicate: Predicate): ReactTestInstance;
    findAll(predicate: Predicate, options?: FindOptions): ReactTestInstance[];
    findByType(type: ElementType | string): ReactTestInstance;
    findAllByType(type: ElementType | string, options?: FindOptions): ReactTestInstance[];
}

export type Predicate = (instance: ReactTestInstance) => boolean;

export interface FindOptions {
    deep?: boolean;
}

export interface ReactTestRendererJSON {
    type: string;
    props: Record<string, any>;
    children: null | ReactTestRendererNode[];
}

export type ReactTestRendererNode = ReactTestRendererJSON | string;

export interface ReactTestRenderer {
    readonly root: ReactTestInstance;
    update(element: ReactElement): void;
    unmount(): void;
    toJSON(): ReactTestRendererNode | ReactTestRendererNode[] | null;
}

export interface TestRendererOptions {
    /**
     * Called for every host element once it is mounted. Whatever object it returns is
     * merged onto the real DOM node, which lets a spec stub the parts of the node its
     * component reads through a ref - `getBoundingClientRect()`, typically.
     *
     * Note the timing: react-test-renderer mocked the node during the commit, before
     * refs were attached, while this runs once the render (effects included) is done.
     * A component that reads the mocked node from an effect would therefore see the
     * untouched DOM node; reading it later, from an event handler, is fine.
     */
    createNodeMock?: (element: ReactElement) => unknown;
}

/**
 * The two fibers of an alternate pair swap places on every commit, so an instance that
 * a spec captured before an `update()` may be holding the one that is no longer current.
 * Looking the pair up in the live tree is cheap at these tree sizes and, unlike following
 * `return` pointers, cannot be fooled by a bailed-out subtree.
 */
function currentFiber(fiber: Fiber, root: FiberRoot): Fiber {
    if (!fiber.alternate) {
        return fiber;
    }
    const match = (node: Fiber): Fiber | null => {
        if (node === fiber || node === fiber.alternate) {
            return node;
        }
        for (let child = node.child; child; child = child.sibling) {
            const found = match(child);
            if (found) {
                return found;
            }
        }
        return null;
    };
    return match(root.current) ?? fiber;
}

class TestInstance implements ReactTestInstance {
    constructor(
        private readonly fiber: Fiber,
        private readonly root: FiberRoot
    ) {}

    private get current(): Fiber {
        return currentFiber(this.fiber, this.root);
    }

    get type(): ElementType | string | null {
        return this.current.type;
    }

    get props(): Record<string, any> {
        // A host root carries no props of its own, but predicates still run against it.
        return this.current.memoizedProps ?? {};
    }

    get parent(): ReactTestInstance | null {
        for (let parent = this.current.return; parent; parent = parent.return) {
            if (instanceTags.has(parent.tag)) {
                return new TestInstance(parent, this.root);
            }
        }
        return null;
    }

    get children(): (ReactTestInstance | string)[] {
        const current = this.current;
        // react-dom sets a lone string/number child as text content instead of giving it
        // a fiber of its own, so it has to be put back by hand.
        const inlineText = current.memoizedProps?.children;
        if (typeof current.type === 'string' && (typeof inlineText === 'string' || typeof inlineText === 'number')) {
            return [String(inlineText)];
        }

        const children: (ReactTestInstance | string)[] = [];
        const collect = (node: Fiber | null) => {
            for (; node; node = node.sibling) {
                if (instanceTags.has(node.tag)) {
                    children.push(new TestInstance(node, this.root));
                } else if (node.tag === HOST_TEXT) {
                    children.push(String(node.memoizedProps));
                } else {
                    // Fragments, providers, suspense boundaries and the like are not
                    // instances themselves, so their children belong to this node.
                    collect(node.child);
                }
            }
        };
        collect(current.child);
        return children;
    }

    find(predicate: Predicate): ReactTestInstance {
        return expectOne(this.findAll(predicate, {deep: false}), 'matching custom predicate');
    }

    findAll(predicate: Predicate, options?: FindOptions): ReactTestInstance[] {
        // `{}` means shallow, exactly as in react-test-renderer.
        const deep = options ? options.deep : true;
        const results: ReactTestInstance[] = [];
        if (predicate(this)) {
            results.push(this);
            if (!deep) {
                return results;
            }
        }
        for (const child of this.children) {
            if (typeof child !== 'string') {
                results.push(...child.findAll(predicate, options));
            }
        }
        return results;
    }

    findByType(type: ElementType | string): ReactTestInstance {
        return expectOne(this.findAllByType(type, {deep: false}), `with node type: "${String(type)}"`);
    }

    findAllByType(type: ElementType | string, options?: FindOptions): ReactTestInstance[] {
        return this.findAll(instance => instance.type === type, options);
    }
}

function expectOne(all: ReactTestInstance[], message: string): ReactTestInstance {
    if (all.length === 1) {
        return all[0];
    }
    throw new Error(
        (all.length === 0 ? 'No instances found ' : `Expected 1 but found ${all.length} instances `) + message
    );
}

function getFiberRoot(container: Element): FiberRoot {
    const key = Object.keys(container).find(name => name.startsWith('__reactContainer$'));
    if (!key) {
        throw new Error('Could not find the React root on the container - did the render fail?');
    }
    // The property holds the fiber React created first; the committed one is `current`.
    return (container as unknown as Record<string, Fiber>)[key].stateNode as FiberRoot;
}

function toJSONNodes(fiber: Fiber | null): ReactTestRendererNode[] {
    const nodes: ReactTestRendererNode[] = [];
    for (let node = fiber; node; node = node.sibling) {
        if (node.tag === HOST_TEXT) {
            nodes.push(String(node.memoizedProps));
        } else if (typeof node.type === 'string') {
            const {children, ...props} = node.memoizedProps ?? {};
            const childNodes =
                typeof children === 'string' || typeof children === 'number'
                    ? [String(children)]
                    : toJSONNodes(node.child);
            nodes.push({type: node.type, props, children: childNodes.length ? childNodes : null});
        } else {
            nodes.push(...toJSONNodes(node.child));
        }
    }
    return nodes;
}

function applyNodeMocks(fiber: Fiber | null, createNodeMock: TestRendererOptions['createNodeMock']): void {
    if (!createNodeMock) {
        return;
    }
    for (let node = fiber; node; node = node.sibling) {
        if (typeof node.type === 'string' && node.stateNode) {
            const mock = createNodeMock({type: node.type, props: node.memoizedProps ?? {}} as ReactElement);
            if (mock && typeof mock === 'object') {
                Object.assign(node.stateNode, mock);
            }
        }
        applyNodeMocks(node.child, createNodeMock);
    }
}

/**
 * Drop-in replacement for `react-test-renderer`'s `create`.
 */
export function create(element: ReactElement, options: TestRendererOptions = {}): ReactTestRenderer {
    // Everything here renders SVG, and several specs render a fragment (`<Gradient>`,
    // `<DropShadow>`, a bare `<Layer>`) with no `<svg>` of its own. React picks its
    // namespace from the container, so an SVG container keeps those in the SVG namespace
    // instead of making react-dom report every tag as unknown HTML.
    const container = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    document.body.appendChild(container);

    const {rerender, unmount} = render(element, {container});
    const root = getFiberRoot(container);
    applyNodeMocks(root.current.child, options.createNodeMock);

    return {
        get root(): ReactTestInstance {
            return new TestInstance(root.current, root);
        },
        update(nextElement: ReactElement) {
            rerender(nextElement);
            applyNodeMocks(root.current.child, options.createNodeMock);
        },
        unmount,
        toJSON() {
            const nodes = toJSONNodes(root.current.child);
            if (nodes.length === 0) {
                return null;
            }
            return nodes.length === 1 ? nodes[0] : nodes;
        }
    };
}

export {act};
