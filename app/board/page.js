import Canvas from "../../components/canvas";

export default function Board() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden">
      <Canvas />
    </div>
  );
}
