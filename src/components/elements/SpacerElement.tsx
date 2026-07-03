import type { SpacerElementSchema } from "../../types.ts";
import type { z } from "zod";

type Props = z.infer<typeof SpacerElementSchema> & { theme?: string };

export default function SpacerElement({ height = "1rem" }: Props) {
  return <div style={{ height }} />;
}
