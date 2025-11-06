import { useState, useEffect } from "react";
import {
  Music,
  Calendar,
  ListMusic,
  Play,
  Shuffle,
  Users,
  TrendingUp,
  Clock,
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

interface GlobalStats {
  total_usuarios: number;
  canciones_mas_escuchadas: Array<{
    id: number;
    artist: string;
    song: string;
    album_name: string;
    veces_escuchada: number;
  }>;
  canciones_mas_actuales: Array<{
    id: number;
    artist: string;
    song: string;
    album_name: string;
    timestamp: string;
  }>;
  top_usuarios: Array<{
    user_id: string;
    total_registros: number;
    primera_escucha: string;
    ultima_escucha: string;
    rango_fechas: string;
  }>;
}

type Page = "global" | "user";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("global");
  const [userId, setUserId] = useState("");
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const API_BASE_URL = "http://34.174.155.140:8000";

  useEffect(() => {
    fetchGlobalStats();
  }, []);

  const fetchGlobalStats = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/stats`, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("Error al obtener estadísticas globales");
      }

      const data = await response.json();
      setGlobalStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserStats = async () => {
    if (!userId.trim()) {
      setError("Por favor ingresa un ID de usuario");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}/stats`, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario no encontrado");
        }
        throw new Error("Error al obtener estadísticas");
      }

      const data = await response.json();
      setUserStats(data);
      setCurrentPage("user");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  };

  const createListeningRecord = async (trackId: number) => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/listening`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, track_id: trackId }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario o canción no encontrada");
        }
        throw new Error("Error al crear registro de escucha");
      }

      await response.json();
      setSuccess("¡Registro de escucha creado exitosamente!");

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

  const createRandomListening = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_BASE_URL}/listening_random`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Usuario no encontrado");
        }
        throw new Error("Error al crear registro de escucha aleatoria");
      }

      await response.json();
      setSuccess("¡Canción aleatoria registrada exitosamente!");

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const goBackToGlobal = () => {
    setCurrentPage("global");
    setUserId("");
    setUserStats(null);
    setError("");
    setSuccess("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      fetchUserStats();
    }
  };

  if (currentPage === "user") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 p-4">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={goBackToGlobal}
            className="mb-4 flex items-center gap-2 bg-white text-purple-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100 transition"
          >
            ← Volver a Estadísticas Globales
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-cyan-500 to-teal-500">
      <div className="fixed top-4 right-4 z-10 bg-white rounded-xl shadow-lg p-4 w-80">
        <h3 className="text-lg font-bold text-gray-800 mb-3">Buscar Usuario</h3>
        <div className="space-y-3">
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ingresa ID de usuario"
            className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 transition"
          />
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
          <button
            onClick={fetchUserStats}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Buscando..." : "Ver Estadísticas"}
          </button>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <div className="bg-white p-4 rounded-full shadow-lg">
            <TrendingUp className="w-10 h-10 text-blue-600" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-white">
              Estadísticas Globales
            </h1>
            <p className="text-blue-100 text-lg">
              Actividad de toda la plataforma
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
          <div className="flex items-center gap-4 mb-4">
            <Users className="w-8 h-8 text-blue-600" />
            <h3 className="text-2xl font-semibold text-gray-800">
              Total de Usuarios
            </h3>
          </div>
          <p className="text-6xl font-bold text-blue-600">
            {globalStats?.total_usuarios || 0}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <TrendingUp className="w-7 h-7 text-purple-600" />
              Top 10 Más Escuchadas
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {globalStats?.canciones_mas_escuchadas?.map((cancion, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex items-start gap-3">
                    <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {cancion.song}
                      </h3>
                      <p className="text-gray-600 text-sm truncate">
                        {cancion.artist}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {cancion.album_name}
                      </p>
                      <p className="text-xs font-semibold text-purple-600 mt-1">
                        🎧 {cancion.veces_escuchada} escuchas
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6">
              <Clock className="w-7 h-7 text-cyan-600" />
              Canciones Recientes
            </h2>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {globalStats?.canciones_mas_actuales?.map((cancion, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 truncate">
                      {cancion.song}
                    </h3>
                    <p className="text-gray-600 text-sm truncate">
                      {cancion.artist}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {cancion.album_name}
                    </p>
                    <p className="text-xs text-cyan-600 mt-1">
                      ⏰ {formatDate(cancion.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-6">
            <Users className="w-7 h-7 text-green-600" />
            Top 5 Usuarios Más Activos
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {globalStats?.top_usuarios?.map((usuario, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-green-50 to-teal-50 border-2 border-green-200 rounded-xl p-4 hover:shadow-lg transition"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="bg-gradient-to-br from-green-500 to-teal-500 text-white font-bold rounded-full w-12 h-12 flex items-center justify-center mb-3 text-xl">
                    {index + 1}
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg mb-1 truncate w-full">
                    {usuario.user_id}
                  </h3>
                  <p className="text-3xl font-bold text-green-600 mb-2">
                    {usuario.total_registros}
                  </p>
                  <p className="text-xs text-gray-500">escuchas</p>
                  <p className="text-xs text-gray-600 mt-2">
                    {usuario.rango_fechas}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
