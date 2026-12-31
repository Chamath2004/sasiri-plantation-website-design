import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { headTags, llmsTxt, PAGES } from './utils/seo';

const BASE = import.meta.env.BASE_URL;

export const render = (path: string) => renderToString(
  <StaticRouter basename={BASE} location={BASE + path.slice(1)}><App /></StaticRouter>
);
