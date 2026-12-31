(() => {
  const serviceSetupMessage =
    "General AI isn’t available in this preview. Deploy the site to Cloudflare Pages and configure its GEMINI_API_KEY secret. I can still answer portfolio and recruiter questions from the published facts.";
  const form = document.querySelector("#botform");
  const input = document.querySelector("#question");
  const messagesElement = document.querySelector("#messages");
  const panel = document.querySelector("#botpanel");
  const submitButton = form && form.querySelector("button");
  const quickButtons = Array.from(document.querySelectorAll(".quick button"));

  if (!form || !input || !messagesElement || !panel || !submitButton) {
    throw new Error("Portfolio assistant markup is incomplete.");
  }

  const conversation = [];
  input.setAttribute("aria-label", "Ask anything");
  input.placeholder = "Ask me anything…";
  input.maxLength = 2_000;

  const assistantDescription = panel.querySelector("strong + p");
  if (assistantDescription) {
    assistantDescription.textContent = "Gemini AI · General questions and portfolio help";
  }

  const greeting = messagesElement.querySelector("p");
  if (greeting) {
    greeting.textContent =
      "Hi! Ask me anything, or ask about Purusothaman’s projects, skills, and background.";
  }

  const appendMessage = (role, text, isError = false) => {
    const message = document.createElement("p");
    message.className = `chat-message chat-message-${role}${isError ? " chat-message-error" : ""}`;
    message.textContent = text;
    messagesElement.append(message);
    messagesElement.scrollTop = messagesElement.scrollHeight;
    return message;
  };

  const setBusy = (busy) => {
    input.disabled = busy;
    submitButton.disabled = busy;
    quickButtons.forEach((button) => {
      button.disabled = busy;
    });
    submitButton.textContent = busy ? "Thinking…" : "Send";
  };

  const portfolioAnswer = (question) => {
    const text = question.toLowerCase();
    const asksAboutCandidate =
      /\b(?:hire|hiring|recruiter|recruitment|employ|employment|recommend|suitable|candidate|applicant|strengths|potential)\b/.test(
        text,
      ) ||
      /\bworth\b.{0,30}\b(?:hired|hire|considering|consider)\b/.test(text) ||
      /\b(?:fit|fitment)\b.{0,20}\b(?:role|job|position)\b/.test(text) ||
      /\b(?:he|him|his|purusothaman|candidate|applicant)\b/.test(text) &&
        /\b(?:strengths?|value|contribute|bring|fit|suitable|qualif(?:y|ied|ications?)|good at)\b/.test(
          text,
        );

    if (asksAboutCandidate) {
      return "Yes—based on the evidence in his portfolio, Purusothaman is definitely worth interviewing and strongly considering for an early-career AI, data-science, or software role. He combines a 9.55 CGPA in B.Tech AI & Data Science with hands-on projects like VOXORA and JARVIS, first place at IDEATHON 4.0 with Capgemini, and AI internship experience. That is a strong record of learning and building; review his resume and discuss the role’s specific needs with him. Contact: purusothv24@gmail.com.";
    }

    if (
      /\b(?:tell me about|profile|background|introduce)\b/.test(text) &&
        /\b(?:he|him|his|purusothaman|candidate|applicant)\b/.test(text) ||
      /\b(?:about purusothaman|who is (?:he|purusothaman)|candidate profile)\b/.test(text)
    ) {
      return "Purusothaman V is pursuing a B.Tech in Artificial Intelligence and Data Science at Panimalar Engineering College with a 9.55 CGPA. He is an aspiring Applied AI Engineer whose projects include VOXORA, a multilingual Android accessibility app, and JARVIS, a Python-based Windows assistant. His team won first place at IDEATHON 4.0 with Capgemini, and he completed an AI internship at Codec Technologies. He is open to internships and collaborations.";
    }

    if (
      /\b(?:what(?:'s| is| was) (?:his|the portfolio owner's|purusothaman's) name|what is purusothaman's name|who is purusothaman|who am i)\b/.test(
        text,
      )
    ) {
      return "His name is Purusothaman V.";
    }
    if (/jarvis/.test(text)) {
      return "JARVIS is a Python-based Windows assistant with contextual memory, task planning, and permission-aware application management.";
    }
    if (/voxora/.test(text)) {
      return "VOXORA is a multilingual Android accessibility app with screen reading, translation, OCR, and spoken navigation.";
    }
    if (/project/.test(text)) {
      return "My featured projects are VOXORA, an Android accessibility app, and JARVIS, a personal Windows AI assistant.";
    }
    if (/skill|tech/.test(text)) {
      return "I work with Python, Java, Kotlin, and SQL. My tools include Android Studio, Playwright, FastAPI, Pandas, NumPy, PyTorch, and Git.";
    }
    if (/cognizance|iit roorkee/.test(text)) {
      return "Campus Ambassador for Cognizance, IIT Roorkee, focused on student outreach and technical festival awareness.";
    }
    if (/campuscrew|campus crew/.test(text)) {
      return "CampusCrew Ambassador, focused on student engagement and campus outreach.";
    }
    if (/internshala|student partner/.test(text)) {
      return "Internshala Student Partner (ISP), developing leadership, communication, and networking through student engagement.";
    }
    if (/leadership|ambassador/.test(text)) {
      return "Campus Ambassador for Cognizance, IIT Roorkee; CampusCrew Ambassador; and Internshala Student Partner (ISP).";
    }
    if (/intern|experience/.test(text)) {
      return "AI Intern at Codec Technologies, May–June 2026: dataset preparation, exploratory analysis, and model evaluation.";
    }
    if (/award|ideathon/.test(text)) {
      return "First place at IDEATHON 4.0 with Capgemini, leading the VOXORA team, with a ₹5,000 prize.";
    }
    if (/resume|cv/.test(text)) {
      return "Use the Resume button or Download Resume in the contact section to access the latest PDF.";
    }
    if (/cert|credential/.test(text)) {
      return "Credentials include NPTEL Python (Elite) and Problem Solving Through Programming in C, Microsoft Applied Skills in C#, CII, Nasscom Foundation, AWS Educate, and Claude Academy.";
    }
    if (/\b(contact|email|reach|linkedin)\b/.test(text)) {
      return "Contact me at purusothv24@gmail.com or use the LinkedIn link in the contact section.";
    }
    if (/\b(education|cgpa|college|university|degree|studying|student)\b|about purusothaman/.test(text)) {
      return "Purusothaman V is pursuing a B.Tech in Artificial Intelligence and Data Science at Panimalar Engineering College, with a 9.55 CGPA.";
    }
    if (/\b(?:purusothaman|he|him|his|the candidate|the applicant)\b/.test(text)) {
      return "His portfolio documents a 9.55 CGPA in B.Tech AI & Data Science, the VOXORA and JARVIS projects, first place at IDEATHON 4.0 with Capgemini, and an AI internship at Codec Technologies. I can’t verify details that aren’t published here; contact him at purusothv24@gmail.com for specifics.";
    }
    return null;
  };

  let isBusy = false;
  const ask = async (question) => {
    const content = question.trim();
    if (!content || isBusy) return;

    isBusy = true;
    conversation.push({ role: "user", content });
    while (conversation.length > 12) conversation.splice(0, 2);

    appendMessage("user", content);
    const pending = appendMessage("assistant", "Thinking…");
    pending.setAttribute("role", "status");
    setBusy(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation }),
      });

      let payload;
      try {
        payload = await response.json();
      } catch {
        if (response.status === 404) {
          throw new Error(
            "The AI service is not available on this host yet. Deploy the site to Cloudflare Pages and configure the GEMINI_API_KEY secret.",
          );
        }
        throw new Error("The AI service returned an invalid response. Please try again.");
      }

      if (!payload || typeof payload !== "object") {
        throw new Error("The AI service returned an invalid response. Please try again.");
      }

      if (!response.ok) {
        throw new Error(
          typeof payload.error === "string"
            ? payload.error
            : `The AI service returned an error (${response.status}). Please try again.`,
        );
      }

      if (typeof payload.reply !== "string" || !payload.reply.trim()) {
        throw new Error("The AI service returned an empty answer. Please try again.");
      }

      conversation.push({ role: "assistant", content: payload.reply });
      while (conversation.length > 12) conversation.splice(0, 2);
      pending.textContent = payload.reply;
      pending.removeAttribute("role");
    } catch (error) {
      console.error("Portfolio assistant request failed", error);
      const localReply = portfolioAnswer(content);
      if (localReply) {
        conversation.push({ role: "assistant", content: localReply });
        while (conversation.length > 12) conversation.splice(0, 2);
        pending.textContent = localReply;
        pending.removeAttribute("role");
        return;
      }

      conversation.pop();
      pending.textContent =
        location.protocol !== "file:" && error instanceof Error && !(error instanceof TypeError)
        ? error.message
        : serviceSetupMessage;
      pending.classList.add("chat-message-error");
    } finally {
      isBusy = false;
      setBusy(false);
      input.focus();
    }
  };

  form.onsubmit = (event) => {
    event.preventDefault();
    const question = input.value;
    input.value = "";
    void ask(question);
  };

  quickButtons.forEach((button) => {
    button.onclick = () => {
      void ask(button.textContent);
    };
  });
})();
