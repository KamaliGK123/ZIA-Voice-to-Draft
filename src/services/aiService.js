// src/services/aiService.js

export const generateDraft = async (casualText) => {
  console.log("Processing Voice:", casualText);

  // 1. Simulate "Thinking" Delay (1.5 seconds)
  await new Promise((resolve) => setTimeout(resolve, 1500));

  // 2. SMART SIMULATION LOGIC
  // This mimics AI by looking for keywords in what you said 
  // and returning a CLEAN, PROFESSIONAL email draft.
  
  const text = casualText.toLowerCase();

  // CASE 1: Running Late
  if (text.includes("late") || text.includes("traffic") || text.includes("delayed")) {
    return `Dear Team,

Please accept my apologies as I will be running a little late today due to unforeseen traffic. I expect to be online/in the office within the next 30 minutes.

Thank you for your understanding.

Best regards,`;
  }

  // CASE 2: Scheduling a Meeting
  if (text.includes("meeting") || text.includes("schedule") || text.includes("discuss")) {
    return `Hi Team,

I would like to request a brief meeting to discuss the project updates. Would you be available sometime tomorrow afternoon?

Please let me know what time works best for you.

Best regards,`;
  }

  // CASE 3: Sending a File/Report
  if (text.includes("file") || text.includes("attached") || text.includes("report")) {
    return `Dear [Recipient],

Please find the requested documents attached to this email. 

If you have any questions or need further details, feel free to reach out.

Best regards,`;
  }

  // CASE 4: Leave/Sick
  if (text.includes("sick") || text.includes("leave") || text.includes("not feeling well")) {
    return `Dear Manager,

I am writing to inform you that I am not feeling well today and will need to take a sick day. I will be checking emails intermittently but may be slow to respond.

I hope to be back online tomorrow.

Best regards,`;
  }

  // CASE 5: Generic / Default (Clean Fallback)
  // If no keywords match, it just formats your spoken text professionally.
  return `Dear [Recipient],

${capitalizeFirstLetter(casualText)}
Best regards,`;
};

// Helper function to capitalize the first letter for the default case
function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}