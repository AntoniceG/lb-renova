import { getSupabaseAdmin } from "@/lib/supabase/admin";

/**
 * Appelée chaque jour par la tâche planifiée Vercel (`vercel.json`) : le plan gratuit de Supabase
 * met la base en pause après environ une semaine d'inactivité, et le formulaire de devis tombe en
 * panne. À supprimer si la base passe en plan payant.
 *
 * Si `CRON_SECRET` est défini dans Vercel, seul l'appel planifié (qui l'envoie) est accepté.
 * La réponse ne contient aucune donnée.
 */
export async function GET(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  try {
    const { error } = await getSupabaseAdmin().from("leads").select("id").limit(1);
    if (error) throw new Error(`Supabase : ${error.message}`);
    return Response.json({ ok: true });
  } catch (error) {
    console.error(
      "[keep-alive] base injoignable :",
      error instanceof Error ? error.message : "erreur inconnue",
    );
    return Response.json({ ok: false }, { status: 500 });
  }
}
