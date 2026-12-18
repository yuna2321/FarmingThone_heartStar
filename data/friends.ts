export const friends = [
  {
    id: "kongdak",
    name: "콩닥이",
    line: "으앗! 마음이 너무 빨리 뛰어! 잠깐 멈추고 싶어!",
    appearance: "코랄핑크색 심장",
    description: "걱정이 많고 긴장을 잘해요. 감정이 커지면 심장이 빨리 뛰어요.",
    voice: "조심스럽고 귀엽게",
    emotion: "화남, 긴장",
    activity: "마음의 멈춤 버튼 만들기",
  },
  {
    id: "mongle",
    name: "몽글이",
    line: "마음이 자꾸 작아져… 포근한 곳에서 잠깐 쉬고 싶어.",
    appearance: "연보라색 토끼",
    description:
      "평소에는 느긋하지만 불안할 때는 몸이 작아져요. 아늑하고 안전한 곳을 좋아해요.",
    voice: "여유롭고 부드럽게",
    emotion: "불안",
    activity: "나만의 숨 쉴 공간 그리기",
  },
  {
    id: "gureum",
    name: "구름이",
    line: "오늘은 내 마음에 비가 내리네. 작은 우산이 필요할 것 같아.",
    appearance: "하늘색 구름",
    description:
      "다른 친구의 이야기를 들어 주는 따뜻한 친구예요. 슬픔을 빗방울로 표현해요.",
    voice: "다정하게 공감하며",
    emotion: "슬픔",
    activity: "구름이에게 우산 편지 쓰기",
  },
  {
    id: "tori",
    name: "토리",
    line: "오늘은 말주머니를 닫을래.",
    appearance: "연두색 새싹",
    description:
      "말주머니를 닫고 혼자 생각해요. 그림과 색깔로 마음을 전하기도 해요.",
    voice: "짧고 차분하게",
    emotion: "말하기 싫음, 표현하기 어려움",
    activity: "말 대신 색으로 말주머니 채우기",
  },
  {
    id: "bodeul",
    name: "보들이",
    line: "흠~ 조금 더 쉬고 싶은걸. 담요 속에서 마음을 충전할래.",
    appearance: "노란색 베개",
    description:
      "졸리고 포근한 친구예요. 지치면 담요 속에 숨어 충분히 쉬며 마음을 충전해요.",
    voice: "느리고 나른하게",
    emotion: "피로, 지침",
    activity: "쉬어도 되는 시간표 만들기",
  },
] as const;
export const portrait = (i: number) => "/characters/" + friends[i].id + ".png";
