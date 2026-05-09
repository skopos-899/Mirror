const DEFAULT_URL = "https://script.google.com/macros/s/AKfycbyL2DXMvxiqet_aYa-3mWizM2GG2sVflLc1KZyFe1KbU1JPxomNx3uzAD6AN3_fkOSa/exec";

// Use Vite's environment variable for the script URL if set, otherwise fallback to the default.
export const API_URL = import.meta.env.VITE_GOOGLE_SHEETS_API_URL || import.meta.env.APP_URL || DEFAULT_URL;

export async function fetchCircleData(circleId: string) {
  try {
    const res = await fetch(`${API_URL}?action=get_circle_data&circleId=${circleId}`, {
      method: "GET",
      // mode: "no-cors" - Note: no-cors prevents reading JSON response, so we just use standard GET.
      // GAS allows standard GET.
    });
    return await res.json();
  } catch (error) {
    console.error("fetchCircleData error:", error);
    return null;
  }
}

export async function updateUserNameInSheet(userId: string, newName: string, email?: string) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "update_user_name",
        userId,
        newName,
        email
      })
    });
    return await res.json();
  } catch (error) {
    console.error("updateUserName error:", error);
    return null;
  }
}

export async function syncDailyUsage(payload: any) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "sync_daily_usage",
        ...payload
      })
    });
    return await res.json();
  } catch (error) {
    console.error("syncDailyUsage error:", error);
    return null;
  }
}

export async function syncLoginInfo(loginInfo: { id: string; email: string; name: string; circleId?: string }) {
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "sync_login_info",
        loginInfo,
      })
    });
    return await res.json();
  } catch (error) {
    console.error("syncLoginInfo error:", error);
    return null;
  }
}
