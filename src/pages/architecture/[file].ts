import { blueprints } from '../../data/architecture';
import { drawio, svg } from '../../lib/architecture';

export function getStaticPaths() {
  const asset = (file: string, body: string) => ({ params: { file }, props: { body } });
  return [
    asset('portfolio.drawio', drawio(blueprints)),
    ...Object.entries(blueprints).flatMap(([slug, g]) => [
      asset(slug + '.svg', svg(g)),
      asset(slug + '.drawio', drawio({ [slug]: g })),
    ]),
  ];
}
export function GET({ props, params }: { props: { body: string }; params: { file: string } }) {
  return new Response(props.body, {
    headers: { 'Content-Type': params.file.endsWith('.svg') ? 'image/svg+xml' : 'application/xml' },
  });
}
