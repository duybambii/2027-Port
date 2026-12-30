"use client";

/*
  A project as a file folder. Hover, or tab to it, and it lifts out of the drawer.
  Press it and it gives a little. Open it and the folder grows into the project page:
  the matching half of that move is the <ViewTransition> in app/work/[slug]/page.tsx.
*/
import Link from "next/link";
import { ViewTransition } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Project } from "@/content/projects";
import ProjectArt from "./ProjectArt";

const MotionLink = motion.create(Link);

type Props = {
  project: Project;
  /** Where the tab sits along the top edge: 0 is far left, 1 is far right. */
  tab?: number;
};

export default function Folder({ project, tab = 0 }: Props) {
  const reduce = useReducedMotion();
  return (
    <ViewTransition name={`folder-${project.slug}`} share="folder" default="none">
      <MotionLink
        href={`/work/${project.slug}`}
        className="folder"
        data-end={tab === 0 ? "left" : tab === 1 ? "right" : undefined}
        style={{ "--folder": project.color, "--folder-ink": project.ink, "--tab": tab } as React.CSSProperties}
        whileHover={reduce ? undefined : { y: -36 }}
        whileFocus={reduce ? undefined : { y: -36 }}
        whileTap={reduce ? undefined : { y: -28, scale: 0.992 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
      >
        <span className="folder-tab">{project.title}</span>
        <span className="folder-body">
          <span className="folder-text">
            <span className="block max-w-[24ch] text-xl leading-tight font-medium text-balance sm:text-[1.75rem]">
              {project.summary}
            </span>
            <span className="mt-3 block text-[0.9375rem]">
              {project.type}, {project.year}
            </span>
          </span>
          <ProjectArt art={project.art} className="folder-art" />
        </span>
      </MotionLink>
    </ViewTransition>
  );
}
