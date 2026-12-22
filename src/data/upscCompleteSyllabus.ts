import { StudyPlanSyllabusConfig } from '../types/admin';
import {
  UPSC_PRELIMS_SYLLABUS_HTML,
  UPSC_MAINS_SYLLABUS_HTML,
} from './syllabus/upscSyllabusPrelimsMains';
import { UPSC_OPTIONALS_GROUP_A } from './syllabus/upscSyllabusOptionalsA';
import { UPSC_OPTIONALS_GROUP_B } from './syllabus/upscSyllabusOptionalsB';
import { UPSC_OPTIONALS_LITERATURE } from './syllabus/upscSyllabusLiterature';

export const UPSC_COMPLETE_SYLLABUS: StudyPlanSyllabusConfig = {
  prelimsSyllabus: UPSC_PRELIMS_SYLLABUS_HTML,
  mainsSyllabus: UPSC_MAINS_SYLLABUS_HTML,
  prelimsImages: [],
  mainsImages: [],
  optionalSubjects: [
    ...UPSC_OPTIONALS_GROUP_A,
    ...UPSC_OPTIONALS_GROUP_B,
    ...UPSC_OPTIONALS_LITERATURE,
  ],
};
