const FORMSPREE_ENDPOINT = "https://formspree.io/f/xrpqnzzj";

export async function submitToFormspree(fields) {
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(fields),
  });

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error(
      response.ok
        ? "Formspree returned an invalid response."
        : `Formspree submission failed with status ${response.status}.`
    );
  }

  if (!response.ok) {
    const validationMessage = Array.isArray(result?.errors)
      ? result.errors.map((error) => error?.message).filter(Boolean).join(" ")
      : "";

    throw new Error(
      validationMessage ||
        result?.error ||
        `Formspree submission failed with status ${response.status}.`
    );
  }

  return result;
}
