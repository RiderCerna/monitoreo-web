// // ==== Tipos del BACKEND (los que regresan desde /api/auth/login) ====
// type BackendClient = {
//   id: number;
//   code: string;
//   name: string;
// };

// type BackendSuccess = {
//   ok: true;
//   user: {
//     user_id: number;
//     email: string;
//     full_name: string;
//     username: string;
//     clients?: BackendClient[];
//   };
// };

// type BackendFail = {
//   ok: false;
//   message: string;
// };

// type LoginApiResponse = BackendSuccess | BackendFail;

// // ==== El tipo que espera TU Provider ====
// /**
//  * AJUSTA estos campos a los que usa realmente tu AuthProvider.
//  * El error indica que te faltan: id, nombre_usuario, fecha_ultimo_acceso, activo
//  */
// export type UserData = {
//   id: number;
//   nombre_usuario: string;
//   email: string;
//   nombre_completo: string;
//   fecha_ultimo_acceso: string; // ISO string
//   activo: boolean;
//   // Si tu UI necesita clientes, agrega un shape compatible aquí:
//   clientes?: Array<{ id: number; codigo: string; nombre: string }>;
// };

// // ==== Helper de mapeo (backend -> UserData) ====
// function mapBackendToUserData(b: BackendSuccess["user"]): UserData {
//   return {
//     id: b.user_id,
//     nombre_usuario: b.username,
//     email: b.email,
//     nombre_completo: b.full_name,
//     fecha_ultimo_acceso: new Date().toISOString(), // o viene de tu backend si lo tienes
//     activo: true, // o mapea desde tu backend si existe
//     clientes: b.clients?.map((c) => ({
//       id: c.id,
//       codigo: c.code,
//       nombre: c.name,
//     })),
//   };
// }
