/**
 * SENS I (센스아이) 운영 브랜드 전용 기술 상담 및 견적 문의 설정
 * 주의: 제조사(Sensys) 카탈로그의 연락처를 여기에 입력하지 마세요.
 */
export interface BrandContactConfig {
  brandName: string;
  contactName: string;
  phone: string;
  email: string;
  inquiryUrl: string;
  noticeWhenEmpty: string;
}

export const SENS_I_CONTACT: BrandContactConfig = {
  brandName: 'SENS I (센스아이)',
  contactName: '현종성',
  phone: '010-2625-1731',
  email: 'jshyunn@naver.com',
  inquiryUrl: 'https://forms.gle/xE3xLzjWtnHdJNcC8',
  noticeWhenEmpty: '기술 상담 및 견적 문의 정보를 준비 중입니다.',
};
