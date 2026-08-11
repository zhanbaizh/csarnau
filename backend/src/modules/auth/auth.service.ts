import { prisma } from "../../lib/prisma";
import { hashPassword, verifyPassword } from "../../utils/password";
import { signCustomerToken, signStaffToken } from "../../utils/tokens";
import { ConflictError, UnauthorizedError } from "../../utils/errors";

export async function signup(name: string, email: string, password: string) {
  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing) throw new ConflictError("An account with this email already exists");

  const passwordHash = await hashPassword(password);
  const customer = await prisma.customer.create({ data: { name, email, passwordHash } });

  return { token: signCustomerToken(customer.id), customer: toPublicCustomer(customer) };
}

export async function login(email: string, password: string) {
  const customer = await prisma.customer.findUnique({ where: { email } });
  if (!customer || !(await verifyPassword(password, customer.passwordHash))) {
    throw new UnauthorizedError("Invalid email or password");
  }
  return { token: signCustomerToken(customer.id), customer: toPublicCustomer(customer) };
}

/**
 * Staff log in with their store + a shared/personal PIN rather than an
 * email — faster at a register, and there's no inbox to check. A small
 * shop has few enough staff that checking each PIN hash is cheap; if that
 * ever stops being true, swap this for a lookup by staff id + PIN.
 */
export async function staffLogin(storeId: string, pin: string) {
  const staffMembers = await prisma.staff.findMany({ where: { storeId } });
  for (const staff of staffMembers) {
    if (await verifyPassword(pin, staff.pinHash)) {
      return {
        token: signStaffToken(staff.id, staff.storeId, staff.role),
        staff: { id: staff.id, name: staff.name, role: staff.role, storeId: staff.storeId },
      };
    }
  }
  throw new UnauthorizedError("Invalid store or PIN");
}

function toPublicCustomer(customer: { id: string; name: string; email: string }) {
  return { id: customer.id, name: customer.name, email: customer.email };
}
