import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const data = await req.json();

    const areasObj = {};
    for (const tile of data.tiles) {
      const aName = tile.area || 'Unknown Area';
      const rName = tile.room || 'room_0';

      if (!areasObj[aName]) areasObj[aName] = {};
      if (!areasObj[aName][rName]) areasObj[aName][rName] = [];

      areasObj[aName][rName].push({
        ...tile,
        local_position: { x: tile.x, y: tile.y },
      });
    }

    let globalRoomIdx = 1;
    const finalRooms = [];

    for (const [aName, roomsData] of Object.entries(areasObj)) {
      for (const [rName, tiles] of Object.entries(roomsData)) {
        finalRooms.push({
          id: `room_${globalRoomIdx++}`,
          area_id: aName,
          room_name: rName,
          position: { x: 0, y: 0 },
          width: 0,
          height: 0,
          tiles,
        });
      }
    }

    const lines = [
      'export const sampleArea = {',
      '  "id": "blasphemous_world",',
      '  "name": "Cvstodia",',
      '  "map_bounds": { "minX": 3, "maxX": 90, "minY": 16, "maxY": 65 },',
      '  "rooms": ['
    ];
    finalRooms.forEach((rm, ri) => {
      const commaR = ri < finalRooms.length - 1 ? ',' : '';
      lines.push(
        `    { "id": ${JSON.stringify(rm.id)}, "area_id": ${JSON.stringify(rm.area_id)}, "room_name": ${JSON.stringify(rm.room_name)}, "position": {"x":0,"y":0}, "width": 0, "height": 0, "tiles": [`
      );
      rm.tiles.forEach((tl, ti) => {
        const commaT = ti < rm.tiles.length - 1 ? ',' : '';
        lines.push('      ' + JSON.stringify(tl) + commaT);
      });
      lines.push('    ]}' + commaR);
    });
    lines.push('  ]');
    lines.push('};');

    const filePath = path.join(process.cwd(), 'app', 'data', 'sampleMapData.js');
    fs.writeFileSync(filePath, lines.join('\n') + '\n', 'utf8');

    return Response.json({ success: true, message: 'Map data saved to sampleMapData.js' });
  } catch (err) {
    console.error(err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
