/**
 * Local typings for `d3-cloud`.
 *
 * The published `@types/d3-cloud` package declares its types inside `declare module "d3"`
 * and re-exports them as `d3.layout.cloud`, which requires the (unrelated) `d3` package
 * to be installed. It also types `Word.style` as a string, whereas a rumble-charts point
 * carries a style *object*, so `CloudLabel` is not assignable to its `Word`.
 *
 * This declaration covers exactly the surface `<Cloud>` uses, parameterised on the word
 * type, so the layout is type-checked against `CloudLabel` directly.
 */
declare module 'd3-cloud' {
    interface CloudLayout<T> {
        size(size: [number, number]): CloudLayout<T>;
        words(words: T[]): CloudLayout<T>;
        font(font: string | ((word: T, index: number) => string)): CloudLayout<T>;
        fontStyle(style: string | ((word: T, index: number) => string)): CloudLayout<T>;
        fontWeight(weight: string | number | ((word: T, index: number) => string | number)): CloudLayout<T>;
        fontSize(size: number | ((word: T, index: number) => number)): CloudLayout<T>;
        rotate(rotate: number | ((word: T, index: number) => number)): CloudLayout<T>;
        padding(padding: number | ((word: T, index: number) => number)): CloudLayout<T>;
        spiral(
            spiral: 'archimedean' | 'rectangular' | ((size: [number, number]) => (t: number) => [number, number])
        ): CloudLayout<T>;
        timeInterval(interval: number): CloudLayout<T>;
        random(random: () => number): CloudLayout<T>;
        canvas(canvas: () => HTMLCanvasElement): CloudLayout<T>;
        on(type: 'word' | 'end', listener: (words: T[]) => void): CloudLayout<T>;
        start(): CloudLayout<T>;
        stop(): CloudLayout<T>;
    }

    export default function cloud<T>(): CloudLayout<T>;
}
