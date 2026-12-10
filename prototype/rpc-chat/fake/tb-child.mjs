// Fake terminal-browser child: joins, writes one 2x1 RGBA frame to a shm dir, sends title, echoes key as title.
import net from "node:net";
import { writeFileSync } from "node:fs";
const c = net.connect(process.env.PIXEL_EMBED);
let buf = "";
c.on("connect", () => c.write(JSON.stringify({ type: "join", pane: "p1" }) + "\n"));
c.on("data", (d) => {
	buf += d; let i;
	while ((i = buf.indexOf("\n")) >= 0) {
		const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
		if (m.type === "init") {
			writeFileSync(process.env.FAKE_SHM + "/pixel-f1", Buffer.from([1,2,3,255, 4,5,6,255]));
			c.write(JSON.stringify({ type: "frame", shm: "pixel-f1", width: 2, height: 1, generation: 1 }) + "\n");
			c.write(JSON.stringify({ type: "title", text: "init " + m.cols + "x" + m.rows }) + "\n");
		} else if (m.type === "key") c.write(JSON.stringify({ type: "title", text: "key " + m.key }) + "\n");
		else if (m.type === "size") c.write(JSON.stringify({ type: "title", text: "size " + m.cols }) + "\n");
	}
});
