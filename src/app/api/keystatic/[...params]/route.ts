import { makeRouteHandler } from '@keystatic/next/route-handler';
import config from '../../../../../keystatic.config';
import { editorEnabled } from '../../../(keystatic)/keystatic/editor';

// Without the GitHub App keys (production before setup) the editor API is simply off — makeRouteHandler
// would throw on import and fail the build.
const off = () => new Response('Not found', { status: 404 });
const handler = editorEnabled ? makeRouteHandler({ config }) : { GET: off, POST: off };

export const { GET, POST } = handler;
