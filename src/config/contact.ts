/**
 * SENS I (센스아이) 운영 브랜드 전용 기술 상담 및 견적 문의 설정
 * 주의: 제조사(Sensys) 카탈로그의 연락처를 여기에 입력하지 마세요.
 * 실제 운영 전 SENS I 공식 전화번호 또는 문의 URL을 입력하세요.
 */
export interface BrandContactConfig {
  brandName: string;
  phone: string; // [입력 필요] 예: "02-0000-0000"
  inquiryUrl: string; // [입력 필요] 예: "https://example.com/inquiry"
  noticeWhenEmpty: string;
}

export const SENS_I_CONTACT: BrandContactConfig = {
  brandName: 'SENS I (센스아이)',
  phone: '',
  inquiryUrl: '',
  noticeWhenEmpty: '기술 상담 및 견적 문의 정보를 준비 중입니다.',
};
