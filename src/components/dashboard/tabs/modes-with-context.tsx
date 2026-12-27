"use client";

import { ProjectProvider } from "@/contexts/project-context";
import { FeatureErrorBoundary } from "@/components/shared/feature-error-boundary";
import { ProjectModesContent } from "./modes-content";

interface ProjectModesWithContextProps {
  projectId: string;
  onRefresh: () => void;
}

export function ProjectModesWithContext({ projectId, onRefresh }: ProjectModesWithContextProps) {
  return (
    <FeatureErrorBoundary featureName="Mode controls" compact>
      <ProjectProvider projectId={projectId}>
        <ProjectModesContent onRefresh={onRefresh} />
      </ProjectProvider>
    </FeatureErrorBoundary>
  );
}
