import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { mdxComponents } from "@/components/mdx";
import type { Entry } from "./load";

export async function MdxBody({ entry }: { entry: Entry }) {
  const { default: Content } = await evaluate(entry.body, {
    ...runtime,
    development: false,
    remarkPlugins: [remarkGfm],
  });
  return <Content components={mdxComponents(entry)} />;
}
