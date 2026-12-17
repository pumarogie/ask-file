import { structureFormatStringToArray } from "@/util/openai-service/format-service";

type MATHPIX_RESPONSE = {
  version: string;
  text: string;
  page_idx: number;
  pdf_selected_len: number;
};

export function parseResponse(response: string | null) {
  if (!response) {
    throw new Error("Response is null");
  }
  const match = response.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const pages: unknown = JSON.parse((match?.[1] ?? response).trim());
  if (!Array.isArray(pages) || !pages.every((page) => typeof page?.text === "string")) {
    throw new Error("Expected an array of pages with text");
  }
  return pages;
}
//------------------- Technical Document ------------------- //

export async function streamPDF(pdf_id: string) {
  try {
    const response = await fetch(
      `https://api.mathpix.com/v3/pdf/${pdf_id}/stream`,
      {
        method: "GET",
        headers: {
          app_id: process.env.MATHPIX_APP_ID!,
          app_key: process.env.MATHPIX_APP_KEY!,
        },
      },
    );
    if (!response.ok || !response.body) {
      throw new Error(`Mathpix API error: ${response.statusText}`);
    }
    // Decode once so a multibyte character can span network chunks.
    const text = await response.text();
    const resObject = await structureFormatStringToArray(text);
    if (!resObject.success) throw new Error("Document formatting failed");
    return parseResponse(resObject.response);
  } catch (error) {
    console.error("Error streaming PDF:", error);
    throw error;
  }
}

export async function extractLaTeXFromFile(
  fileKey: string,
): Promise<Array<MATHPIX_RESPONSE>> {
  const fileURL = process.env.AWS_BASE_URL + fileKey;
  const response = await fetch("https://api.mathpix.com/v3/pdf", {
    method: "POST",
    headers: {
      app_id: process.env.MATHPIX_APP_ID!,
      app_key: process.env.MATHPIX_APP_KEY!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url: fileURL,
      streaming: true,
    }),
  });
  if (!response.ok) {
    throw new Error(`Mathpix API error: ${response.statusText}`);
  }
  const data = await response.json();
  const result = await streamPDF(data.pdf_id);
  return result;
}
