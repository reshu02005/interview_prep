"use server";

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { feedbackSchema } from "@/constants";

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript,feedbackId } = params;

  try {
    const formattedTranscript = transcript
      .map(
        (sentence: { role: string; content: string }) =>
          `- ${sentence.role}: ${sentence.content}\n`
      )
      .join("");

    const { object } = await generateObject({
      model: google("gemini-3.5-flash"),
      schema: feedbackSchema,
      prompt: `
        You are an experienced senior technical interviewer evaluating a completed mock interview.

        Below is the complete interview transcript.

        Transcript:
        ${formattedTranscript}

        Evaluate the candidate honestly and critically. Do not be overly generous. Identify weaknesses whenever appropriate and provide constructive feedback.

        Return the evaluation in the required structured format.

        Requirements:

        1. Calculate an overall score (totalScore) from 0 to 100.

        2. Return EXACTLY five objects in categoryScores in the following order:

          1. Communication Skills
          2. Technical Knowledge
          3. Problem Solving
          4. Cultural Fit
          5. Confidence and Clarity

        3. For each category:
          - name must exactly match the category name above.
          - score must be an integer between 0 and 100.
          - comment should contain 2–4 sentences explaining the score with specific observations from the interview.

        4. strengths must contain 3–5 concise bullet-point style strings describing the candidate's strongest qualities.

        5. areasForImprovement must contain 3–5 concise bullet-point style strings describing the most important areas to improve.

        6. finalAssessment should be a detailed summary (4–8 sentences) covering:
          - overall performance,
          - strongest skills,
          - biggest weaknesses,
          - whether the candidate appears ready for the target role,
          - practical recommendations for improvement.

        Important:
        - Return exactly five categoryScores.
        - Do not create additional categories.
        - Do not rename any category.
        - Preserve the exact order listed above.
        - Base your evaluation only on the transcript.
        `,
      system:
        "You are a professional interviewer analyzing a mock interview. Your task is to evaluate the candidate based on structured categories",
    });

    const feedback = {
      interviewId: interviewId,
      userId: userId,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    let feedbackRef;

    if (feedbackId) {
      feedbackRef = db.collection("feedback").doc(feedbackId);
    } else {
      feedbackRef = db.collection("feedback").doc();
    }

    await feedbackRef.set(feedback);

    return { success: true, feedbackId: feedbackRef.id };
  } catch (error) {
    console.error("Error saving feedback:", error);
    return { success: false };
  }
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  const interview = await db.collection("interviews").doc(id).get();

  return interview.data() as Interview | null;
}

export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  const querySnapshot = await db
    .collection("feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (querySnapshot.empty) return null;

  const feedbackDoc = querySnapshot.docs[0];
  return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
}

// export async function getLatestInterviews(
//   params: GetLatestInterviewsParams
// ): Promise<Interview[] | null> {
//   const { userId, limit = 20 } = params;

//   const interviews = await db
//     .collection("interviews")
//     .orderBy("createdAt", "desc")
//     .where("finalized", "==", true)
//     .where("userId", "!=", userId)
//     .limit(limit)
//     .get();

//   return interviews.docs.map((doc) => ({
//     id: doc.id,
//     ...doc.data(),
//   })) as Interview[];
// }

// export async function getInterviewsByUserId(
//   userId: string
// ): Promise<Interview[] | null> {
//   const interviews = await db
//     .collection("interviews")
//     .where("userId", "==", userId)
//     .orderBy("createdAt", "desc")
//     .get();

//   return interviews.docs.map((doc) => ({
//     id: doc.id,
//     ...doc.data(),
//   })) as Interview[];
// }

export async function getInterviewsWithFeedbackByUserId(
  userId: string
): Promise<Interview[] | null> {
  const feedbackSnapshot = await db
    .collection("feedback")
    .where("userId", "==", userId)
    .get();

  if (feedbackSnapshot.empty) return [];

  const sortedFeedback = feedbackSnapshot.docs.sort((a, b) => {
    const aDate = a.data().createdAt || "";
    const bDate = b.data().createdAt || "";
    return bDate.localeCompare(aDate);
  });

  const seenInterviewIds = new Set<string>();
  const interviews: Interview[] = [];

  for (const feedbackDoc of sortedFeedback) {
    const interviewId = feedbackDoc.data().interviewId as string;
    if (seenInterviewIds.has(interviewId)) continue;
    seenInterviewIds.add(interviewId);

    const interviewDoc = await db.collection("interviews").doc(interviewId).get();
    if (interviewDoc.exists) {
      interviews.push({
        id: interviewDoc.id,
        ...interviewDoc.data(),
      } as Interview);
    }
  }

  return interviews;
}

export async function getAllInterviews(
  limit = 50
): Promise<Interview[] | null> {
  const interviews = await db
    .collection("interviews")
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();

  return interviews.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Interview[];
}
