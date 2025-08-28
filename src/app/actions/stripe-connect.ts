"use server"

import {
  createStripeConnectOnboardingLink,
  getStripeConnectAccount,
  isCreatorPaymentsEnabled,
  createStripeConnectLoginLink,
} from "@/services/StripeConnectIndex"

export async function createOnboardingLink() {
  return await createStripeConnectOnboardingLink()
}

export async function getConnectAccount(accountId?: string) {
  return await getStripeConnectAccount(accountId)
}

export async function checkPaymentsEnabled() {
  return await isCreatorPaymentsEnabled()
}

export async function createLoginLink(accountId?: string) {
  return await createStripeConnectLoginLink(accountId)
}
