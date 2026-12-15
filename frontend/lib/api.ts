export const API_BASE = process.env.BLOG_API ?? 'http://127.0.0.1:8080';

export type InquiryAnswer = {
  id: number;
  content: string;
  regDate: string;
  authorUsername: string;
};

export type Inquiry = {
  id: number;
  title: string;
  content: string;
  answers: InquiryAnswer[];
  regDate: string;
  category: string;
  authorUsername: string;
  imageUrls?: string;
};

