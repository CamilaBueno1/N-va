type Shape = { ty: string; sy?: number; os?: unknown; is?: unknown };
type Animation = { layers: { shapes?: Shape[] }[] };

const animations: [string, Animation][] = [
  ['chat-bags-hero', require('../../assets/animations/chat-bags-hero.json')],
  ['bag-bounce', require('../../assets/animations/bag-bounce.json')],
];

describe('Android Lottie assets', () => {
  test.each(animations)('%s defines both roundness values for stars', (_name, animation) => {
    const stars = animation.layers
      .flatMap((layer) => layer.shapes ?? [])
      .filter((shape) => shape.ty === 'sr' && shape.sy === 1);

    for (const star of stars) {
      expect(star.os).toEqual(expect.objectContaining({ a: expect.any(Number), k: expect.anything() }));
      expect(star.is).toEqual(expect.objectContaining({ a: expect.any(Number), k: expect.anything() }));
    }
  });
});
