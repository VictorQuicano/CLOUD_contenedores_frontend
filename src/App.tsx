import { useState } from "react";
import {
  Music,
  Calendar,
  ListMusic,
  Play,
  ArrowLeft,
  Shuffle,
} from "lucide-react";

interface Cancion {
  id: number;
  artist: string;
  song: string;
  album_name: string;
  timestamp: string;
}

interface UserStats {
  user_id: string;
  ultimas_5_canciones: Cancion[];
  total_canciones_escuchadas: number;
  dia_mas_escuchado: string | null;
}

//interface ListeningResponse {
//  message: string;
//  user_id: string;
//  track_id: number;
//  timestamp: string;
//}

type Page = "input" | "stats";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("input");
  const [userId, setUserId] = useState<string>("");
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  const fetchUserStats = async (): Promise<void> => {
    if (!userId.trim()) {
      setError("Por favor ingresa un ID de usuario");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}/stats`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario no encontrado");
        }
        throw new Error("Error al obtener estadísticas");
      }
      console.log(response);

      const data: UserStats = await response.json();
      setUserStats(data);
      setCurrentPage("stats");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const createListeningRecord = async (trackId: number): Promise<void> => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/listening`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          track_id: trackId,
        }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario o canción no encontrada");
        }
        throw new Error("Error al crear registro de escucha");
      }

      await response.json();
      setSuccess("¡Registro de escucha creado exitosamente!");

      // Recargar estadísticas después de 1 segundo
      setTimeout(() => {
        fetchUserStats();
        setSuccess("");
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const createRandomListening = async (): Promise<void> => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/listening_random`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
        }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario no encontrado");
        }
        throw new Error("Error al crear registro de escucha aleatoria");
      }

      await response.json();

      setSuccess("¡Canción aleatoria registrada exitosamente!");

      // Recargar estadísticas después de 1 segundo
      setTimeout(() => {
        fetchUserStats();
        setSuccess("");
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const goBack = (): void => {
    setCurrentPage("input");
    setUserId("");
    setUserStats(null);
    setError("");
    setSuccess("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === "Enter") {
      fetchUserStats();
    }
  };

  if (currentPage === "input") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-4 rounded-full">
              <Music className="w-12 h-12 text-white" />
            </div>
          </div>

          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
            Music Stats
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Consulta tus estadísticas musicales
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID de Usuario
              </label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ingresa tu ID"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              onClick={fetchUserStats}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Cargando..." : "Ver Estadísticas"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 p-4">
      <div className="max-w-5xl mx-auto">
        <button
          onClick={goBack}
          className="mb-4 flex items-center gap-2 bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-3 rounded-full">
              <Music className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Estadísticas de {userStats?.user_id}
              </h1>
              <p className="text-gray-600">Tu actividad musical</p>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
              {success}
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 p-6 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <ListMusic className="w-6 h-6 text-purple-600" />
                <h3 className="text-lg font-semibold text-gray-800">
                  Total de Canciones
                </h3>
              </div>
              <p className="text-4xl font-bold text-purple-600">
                {userStats?.total_canciones_escuchadas}
              </p>
            </div>

            <div className="bg-gradient-to-br from-pink-100 to-red-100 p-6 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-6 h-6 text-pink-600" />
                <h3 className="text-lg font-semibold text-gray-800">
                  Día Más Activo
                </h3>
              </div>
              <p className="text-2xl font-bold text-pink-600">
                {userStats?.dia_mas_escuchado || "N/A"}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Music className="w-6 h-6" />
                Últimas 5 Canciones
              </h2>

              <button
                onClick={createRandomListening}
                disabled={loading}
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Shuffle className="w-5 h-5" />
                Escuchar Aleatoria
              </button>
            </div>

            <div className="space-y-3">
              {userStats?.ultimas_5_canciones?.map((cancion, index) => (
                <div
                  key={index}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 hover:bg-gray-100 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-lg">
                        {cancion.song}
                      </h3>
                      <p className="text-gray-600">{cancion.artist}</p>
                      <p className="text-sm text-gray-500">
                        {cancion.album_name}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(cancion.timestamp)}
                      </p>
                    </div>

                    <button
                      onClick={() => createListeningRecord(cancion.id)}
                      disabled={loading}
                      className="ml-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-full hover:from-purple-600 hover:to-pink-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Registrar escucha"
                    >
                      <Play className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {(!userStats?.ultimas_5_canciones ||
              userStats.ultimas_5_canciones.length === 0) && (
              <p className="text-center text-gray-500 py-8">
                No hay canciones registradas aún
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
