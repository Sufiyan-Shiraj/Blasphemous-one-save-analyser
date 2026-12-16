export async function POST(req) {
  const { x, y } = await req.json();
  console.log(`\x1b[33m[TILE_CLICK]\x1b[0m x: ${x}, y: ${y}`);
  return Response.json({ success: true });
}
