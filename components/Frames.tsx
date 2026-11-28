import { useId } from "react";
import { FrameArt, type FrameArtProps } from "@/lib/frameArt";

/**
 * Page-level wrapper around the shared frame drawing: gives each instance its
 * own gradient ids. Works in server and client components alike.
 */
export default function Frames(props: Omit<FrameArtProps, "idPrefix">) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return <FrameArt idPrefix={`f${uid}`} {...props} />;
}
