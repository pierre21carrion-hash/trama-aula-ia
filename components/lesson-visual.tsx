import Module9 from "./visuals/module-9";
import Module8 from "./visuals/module-8";
import Module7 from "./visuals/module-7";
import Module6 from "./visuals/module-6";
import Module5 from "./visuals/module-5";
import Module4 from "./visuals/module-4";
import Module3 from "./visuals/module-3";
import Module2 from "./visuals/module-2";
import Module1 from "./visuals/module-1";
import Module0 from "./visuals/module-0";
const modules = [
  Module0,
  Module1,
  Module2,
  Module3,
  Module4,
  Module5,
  Module6,
  Module7,
  Module8,
  Module9,
];
export function Visual({ id }: { id: string }) {
  const Module = modules[Number(id.split(".")[0])];
  return Module ? <Module id={id} key={id} /> : null;
}
