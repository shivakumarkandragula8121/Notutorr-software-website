export type HelpCategoryId =
  | 'course-subscription'
  | 'payments-billing'
  | 'account-login'
  | 'study-material'
  | 'tests-performance'
  | 'technical-support';

export interface HelpCategoryItem {
  id: HelpCategoryId;
  title: string;
  description: string;
  iconName: string;
  pastelBg: string;
  iconColor: string;
  borderHover: string;
  faqs: {
    question: string;
    answer: string;
  }[];
}

export interface SupportTicketFormData {
  category: HelpCategoryId;
  subject: string;
  description: string;
  priority: 'Normal' | 'High' | 'Urgent';
  attachmentName?: string;
}

export interface SubmittedTicket extends SupportTicketFormData {
  ticketId: string;
  createdAt: string;
  status: 'Open' | 'In Review' | 'Resolved';
}
