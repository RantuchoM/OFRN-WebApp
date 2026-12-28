import { useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import { mentionIdsInclude } from "../../utils/commentThreads";

export default function NotificationListener({ supabase }) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel("global-notifications")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sistema_comentarios" },
        (payload) => {
          const newComment = payload.new;
          if (String(newComment.id_autor) === String(user.id)) return;

          if (mentionIdsInclude(newComment.etiquetados, user.id)) {
            new Audio("/notification_sound.mp3").play().catch(() => {});
            const preview = String(newComment.contenido || "").slice(0, 80);
            toast.message("Te mencionaron en un aviso", {
              description: preview,
            });
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, supabase]);

  return null;
}
