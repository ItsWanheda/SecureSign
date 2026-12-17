import type { PageLoad } from './$types';

export const load: PageLoad = ({ url }) => ({
  initialMode: url.searchParams.get('mode') === 'signup' ? 'signup' : 'signin'
});
