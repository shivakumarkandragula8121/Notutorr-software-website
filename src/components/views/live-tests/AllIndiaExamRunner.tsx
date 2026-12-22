import React, { useMemo, useState } from 'react';
import { LiveExaminationView } from '../practice/LiveExaminationView';
import { MainsLiveExamView } from '../practice/MainsLiveExamView';
import type {
  LiveTestAttempt,
  LiveTestEvent,
  LiveTestQuestionItem,
  LiveTestRegistration,
  LiveTestResult,
} from '../../../types/allIndiaLiveTests';
import type { CmsExamPaper, CmsMainsQuestion, CmsPrelimsQuestion } from '../../../types/practiceCms';
import type { MainsPaperConfig } from '../../../data/mainsPracticeData';
import type { OptionLetter } from '../../../data/practiceAssessmentData';
import { allIndiaLiveTestsService } from '../../../services/allIndiaLiveTestsService';

interface AllIndiaExamRunnerProps {
  test: LiveTestEvent;
  registration: LiveTestRegistration;
  attempt: LiveTestAttempt;
  questions: LiveTestQuestionItem[];
  onCompleted: (outcome: {
    attempt: LiveTestAttempt;
    result: LiveTestResult;
    resultsPublished: boolean;
  }) => void;
  onCancelBack: () => void;
}

export const AllIndiaExamRunner: React.FC<AllIndiaExamRunnerProps> = ({
  test,
  registration,
  attempt,
  questions,
  onCompleted,
}) => {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const candidateInfo = useMemo(
    () => ({
      candidateName: registration.candidateName || attempt.candidateName || 'Aspirant',
      paperTitle: test.title,
      state: registration.state || 'India',
      district: registration.district || 'Candidate Center',
      pinCode: registration.pinCode || '110001',
    }),
    [registration, attempt.candidateName, test.title]
  );

  // Remaining full duration anchored to attempt expiry timestamp
  const effectiveDurationMinutes = useMemo(() => {
    const remMs = Math.max(60_000, new Date(attempt.expiresAt).getTime() - Date.now());
    return Math.min(test.durationMinutes, Math.max(1, Math.ceil(remMs / 60_000)));
  }, [attempt.expiresAt, test.durationMinutes]);

  if (test.mode === 'prelims') {
    const examType = test.category === 'CSAT' ? 'csat' : 'gs';
    const secCount = Math.min(4, Math.max(1, Math.ceil(questions.length / 25)));
    const cmsPaper: CmsExamPaper = {
      id: test.id,
      category: 'prelims',
      paperOrder: 1,
      paperCode: test.category.toUpperCase(),
      title: test.title,
      description: test.description,
      totalQuestions: questions.length,
      maxMarks: test.maxMarks,
      marksPerCorrect: test.marksPerCorrect,
      negativeMarks: test.negativeMarks,
      durationMinutes: effectiveDurationMinutes,
      sectionCount: secCount,
      questionsPerSection: Math.ceil(questions.length / secCount),
      sectionStructure: [],
      defaultWordLimits: [],
      usesOptionalSubject: false,
      availabilityStatus: 'published',
      instructionsHtml: test.instructionsHtml,
      publishedVersion: 1,
      updatedAt: test.updatedAt,
    };

    const cmsQuestions: CmsPrelimsQuestion[] = questions.map((q) => ({
      id: q.id,
      paperId: test.id,
      questionNumber: q.questionNumber,
      sectionNumber: Math.min(secCount, Math.ceil(q.questionNumber / Math.ceil(questions.length / secCount))),
      questionText: q.questionText,
      questionImageUrl: '',
      options: (q.options || []) as Array<{ key: 'A' | 'B' | 'C' | 'D'; text: string }>,
      correctOption: 'A',
      explanationHtml: '',
      subject: q.subject,
      topic: q.topic,
      subtopic: '',
      difficulty: 'Medium',
      marks: q.marks || test.marksPerCorrect,
      negativeMarks: q.negativeMarks ?? test.negativeMarks,
      status: 'published',
      version: 1,
      createdAt: test.createdAt,
      updatedAt: test.updatedAt,
    }));

    const handlePrelimsSubmit = async (params: {
      lockedAnswers: Record<number, OptionLetter>;
      timeTakenMinutes: number;
    }) => {
      if (submitting) return;
      setSubmitting(true);
      setSubmitError('');
      try {
        const res = await allIndiaLiveTestsService.submitAttempt(attempt.id, {
          prelimsResponses: params.lockedAnswers,
          timeTakenSeconds: Math.max(1, params.timeTakenMinutes * 60),
          autoSubmitted: params.timeTakenMinutes >= effectiveDurationMinutes,
        });
        onCompleted(res);
      } catch (err: any) {
        setSubmitError(err?.message || 'Submission failed. Retrying...');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="relative">
        {submitError && (
          <div className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold shadow-xl">
            {submitError}
          </div>
        )}
        <LiveExaminationView
          examType={examType}
          cmsPaper={cmsPaper}
          cmsQuestions={cmsQuestions}
          candidateInfo={candidateInfo}
          onSubmitAttempt={handlePrelimsSubmit}
        />
      </div>
    );
  }

  // Mains / Essay / Optional Examination Runner reusing MainsLiveExamView
  const mainsPaper: MainsPaperConfig = {
    id: 'gs-1',
    paperOrder: 1,
    paperCode: test.category.toUpperCase(),
    name: test.title,
    subjectsCovered: [test.category, ...(test.optionalSubjectName ? [test.optionalSubjectName] : [])],
    durationMinutes: effectiveDurationMinutes,
    maxMarks: test.maxMarks,
    usesOptionalSubject: test.mode === 'optional',
    defaultQuestionCount: Math.max(1, questions.length),
  };

  const mainsQuestions: CmsMainsQuestion[] = questions.map((q) => ({
    id: q.id,
    paperId: test.id,
    questionNumber: q.questionNumber,
    sectionLabel: q.subject || 'Section A',
    questionText: q.questionText,
    subject: q.subject,
    topic: q.topic,
    attachments: [],
    subquestions: [],
    marks: q.marks || 15,
    wordLimit: q.wordLimit || 250,
    difficulty: 'Medium',
    modelAnswerHtml: '',
    status: 'published',
    version: 1,
    createdAt: test.createdAt,
    updatedAt: test.updatedAt,
  }));

  const handleMainsSubmit = async (params: {
    questionStates: Record<number, any>;
    timeTakenMinutes: number;
  }) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await allIndiaLiveTestsService.submitAttempt(attempt.id, {
        mainsAnswers: params.questionStates,
        timeTakenSeconds: Math.max(1, params.timeTakenMinutes * 60),
        autoSubmitted: params.timeTakenMinutes >= effectiveDurationMinutes,
      });
      onCompleted(res);
    } catch (err: any) {
      setSubmitError(err?.message || 'Mains submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative">
      {submitError && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold shadow-xl">
          {submitError}
        </div>
      )}
      <MainsLiveExamView
        paper={mainsPaper}
        cmsQuestions={mainsQuestions}
        candidateInfo={candidateInfo}
        onCompleteExam={handleMainsSubmit}
      />
    </div>
  );
};
