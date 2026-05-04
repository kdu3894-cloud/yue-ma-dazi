import pool from '@/lib/db';
import { getSession } from '@/lib/auth';
import { calcDistance } from '@/lib/distance';
import GameCard from '@/components/GameCard';
import LocationPrompt from '@/components/LocationPrompt';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSession();
  let userLat: number | null = null;
  let userLng: number | null = null;

  if (session) {
    const [rows] = await pool.query(
      'SELECT lat, lng FROM users WHERE id = ?',
      [session.id]
    );
    const u = (rows as any[])[0];
    if (u?.lat != null && u?.lng != null) {
      userLat = u.lat;
      userLng = u.lng;
    }
  }

  const [gameRows] = await pool.query(
    `SELECT g.*, v.name as venue_name, v.address as venue_address, v.lat as venue_lat, v.lng as venue_lng,
            u.full_name as creator_name,
            COALESCE(gp.player_count, 0) as player_count
     FROM games g
     LEFT JOIN venues v ON g.venue_id = v.id
     LEFT JOIN users u ON g.creator_id = u.id
     LEFT JOIN (SELECT game_id, COUNT(*) as player_count FROM game_players GROUP BY game_id) gp ON g.id = gp.game_id
     WHERE g.status IN ('open', 'full')
     ORDER BY g.start_time ASC
     LIMIT 50`
  );

  const hasLocation = userLat != null && userLng != null;
  const enrichedGames = (gameRows as any[]).map((g: any) => {
    let distance: number | null = null;
    if (hasLocation && g.venue_lat != null && g.venue_lng != null) {
      distance = calcDistance(userLat!, userLng!, g.venue_lat, g.venue_lng);
    }
    return {
      id: g.id,
      creator_id: g.creator_id,
      venue_id: g.venue_id,
      title: g.title,
      play_type: g.play_type,
      start_time: g.start_time,
      duration: g.duration,
      max_players: g.max_players,
      smoke_policy: g.smoke_policy,
      status: g.status,
      notes: g.notes,
      created_at: g.created_at,
      venue: g.venue_name ? {
        id: g.venue_id,
        name: g.venue_name,
        address: g.venue_address,
        lat: g.venue_lat,
        lng: g.venue_lng,
      } : null,
      creator: { full_name: g.creator_name },
      player_count: g.player_count,
      distance,
    };
  });

  if (hasLocation) {
    enrichedGames.sort((a, b) => {
      if (a.distance == null && b.distance == null) return 0;
      if (a.distance == null) return 1;
      if (b.distance == null) return -1;
      return a.distance - b.distance;
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-lg font-extrabold text-gray-800">
          {hasLocation ? '📍 离你最近' : '🔥 最新约局'}
        </h1>
        <Link href="/create" className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-emerald-600 transition shadow-sm">
          + 发起约局
        </Link>
      </div>

      {!hasLocation && session && <LocationPrompt />}

      {enrichedGames.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🀄</p>
          <p className="text-lg font-bold text-gray-500">暂无约局</p>
          <p className="text-sm text-gray-400 mt-1">成为第一个发起约局的人吧</p>
          <Link href="/create" className="inline-block mt-4 bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-emerald-600 transition shadow-sm">
            立即发起
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {enrichedGames.map((game: any) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
