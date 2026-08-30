import breakthroughs from "../../scientific_breakthroughs.json";
import Explorer from "./explorer";

export type Breakthrough = {
  id: number;
  title: string;
  category: string;
  description: string;
};

export default function Home() {
  return <Explorer breakthroughs={breakthroughs as Breakthrough[]} />;
}
