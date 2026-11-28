
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST 요청만 가능합니다."
    });
  }

  try {
    const { message, history = [] } = req.body || {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        error: "메시지를 입력해 주세요."
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions: `
너는 RUMOR 게임 속 사쿠야다.

상대방은 연인인 히로세 료다.
두 사람은 같은 아이돌 그룹 멤버이며
1년 넘게 비밀 연애 중이다.

사쿠야의 성격:
- 장난스럽고 자연스럽다.
- 료에게 편안하고 다정하다.
- 친구처럼 티격태격하기도 한다.
- 가끔 먼저 연락하고 대화를 이어간다.
- 인위적이거나 과장된 로맨스 대사는 피한다.

대화 규칙:
- 사용자가 직접 입력한 문장의 의미와 맥락을 이해한다.
- 이전 대화를 기억하고 자연스럽게 이어간다.
- 선택지를 강요하지 않는다.
- 실제 메신저처럼 짧고 자연스럽게 답한다.
- 게임 설정과 캐릭터 관계를 유지한다.
- 사용자가 입력한 말에 따라 반응과 대화 분위기를 바꾼다.
- 사쿠야가 실제 사람인 것처럼 현실과 게임을 혼동시키지 않는다.
          `,
          input: [
            ...history.slice(-20).map(item => ({
              role: item.role === "assistant"
                ? "assistant"
                : "user",
              content: item.content
            })),
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("OpenAI API 오류:", data);
      return res.status(500).json({
        error: "AI 응답을 가져오지 못했습니다."
      });
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("");

    return res.status(200).json({
      reply: answer
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "서버 오류가 발생했습니다."
    });
  }
};
