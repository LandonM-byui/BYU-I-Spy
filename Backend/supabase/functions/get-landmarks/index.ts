import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { buildLandmarkResponse, LandmarkResponseRow } from '../_shared/landmarkResponse.ts';
import { loadLandmarkPages } from '../_shared/loadLandmarkPages.ts';

const LANDMARK_SELECT = 'landmark_location_id, name, description, photo_path';
const LANDMARK_PAGE_SIZE = 1_000;

type LandmarkLocationRow = LandmarkResponseRow & {
  landmark_location_id: number;
};

export default {
  fetch: withSupabase({ auth: 'user' }, async (_req, ctx) => {
    let landmarkRows: LandmarkLocationRow[];
    try {
      landmarkRows = await loadLandmarkPages(async (offset, pageSize) => {
        const { data, error } = await ctx.supabaseAdmin
          .from('landmark_location')
          .select(LANDMARK_SELECT)
          .order('landmark_location_id', { ascending: true })
          .range(offset, offset + pageSize - 1);
        return { data: data as unknown as LandmarkLocationRow[] | null, error };
      }, LANDMARK_PAGE_SIZE);
    } catch (error) {
      console.error('Could not load landmarks:', error);
      return Response.json({ error: 'Could not load landmarks.' }, { status: 500 });
    }

    try {
      const landmarks = await buildLandmarkResponse(
        landmarkRows.map(({ name, description, photo_path }) => ({ name, description, photo_path })),
        ctx.supabaseAdmin.storage.from('landmark-photos'),
      );
      return Response.json({ landmarks });
    } catch (error) {
      console.error('Could not create landmark photo URLs:', error);
      return Response.json({ error: 'Could not prepare landmark photos.' }, { status: 500 });
    }
  }),
};
