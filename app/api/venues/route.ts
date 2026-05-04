export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get('keyword');
  if (!keyword) return Response.json({ error: 'missing keyword' }, { status: 400 });

  const apiKey = process.env.NEXT_PUBLIC_TENCENT_MAP_KEY;
  if (!apiKey) {
    return Response.json({ error: '地图服务未配置' }, { status: 500 });
  }

  const url = `https://apis.map.qq.com/ws/place/v1/search?keyword=${encodeURIComponent(keyword + ' 麻将馆')}&boundary=region(成都,0)&key=${apiKey}&page_size=10`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.status !== 0) {
      return Response.json({ error: data.message || '地图搜索失败' }, { status: 502 });
    }

    if (data.data?.length) {
      return Response.json(data.data.map((item: any) => ({
        name: item.title,
        address: item.address,
        lat: item.location.lat,
        lng: item.location.lng,
      })));
    }
    return Response.json([]);
  } catch {
    return Response.json({ error: '地图服务请求失败' }, { status: 502 });
  }
}
