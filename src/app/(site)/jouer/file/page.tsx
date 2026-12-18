import type { Metadata } from "next";
import { EntreeFile } from "@/components/file/EntreeFile";

export const metadata: Metadata = { title: "La file" };

/** Créer un salon de La file, ou en rejoindre un avec son code. Sans compte aussi. */
export default function PageFile() {
  return <EntreeFile />;
}
