import { GoogleGenAI, Type } from "@google/genai";
import { AppointmentType, DocumentType } from "../types";

function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API key not found. Please configure it in Settings.");
  }
  return new GoogleGenAI({ apiKey });
}

export const geminiService = {
  async generateDocumentChecklist(appointmentType: AppointmentType, isNewPatient: boolean, patientNotes?: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a required document checklist for a ${isNewPatient ? 'new' : 'returning'} patient appointment of type: ${appointmentType}. Patient notes: ${patientNotes || 'None'}.
      Return a JSON array of document types from this list: ID, insurance_card, medical_history, consent_form, xray, lab_results, referral, other.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    try {
      return JSON.parse(response.text) as DocumentType[];
    } catch (e) {
      console.error("Failed to parse AI response", e);
      return ["ID", "insurance_card"] as DocumentType[];
    }
  },

  async draftNotification(patientName: string, appointmentDetails: string, type: string, missingDocs?: string[]) {
    const ai = getAI();
    const prompt = `Draft a professional but warm message to a patient named ${patientName}. 
    Appointment details: ${appointmentDetails}. 
    Notification type: ${type}. 
    ${missingDocs && missingDocs.length > 0 ? `Missing documents: ${missingDocs.join(', ')}.` : ''}
    Keep it concise and clear.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  },

  async summarizePatient(history: string) {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Summarize the following patient visit history and notes into a brief, actionable snapshot for a doctor: ${history}`,
    });

    return response.text;
  }
};
