import React from 'react';

export interface LearningSubjectItem {
  id: string;
  name: string;
  paperCode: string;
  paperTag: string;
  iconBg: string;
  iconColor: string;
  weightage: string;
  modulesCount: number;
  lecturesCount: number;
  estimatedHours: number;
  description: string;
  syllabusTopics: string[];
}
