import { apiClient } from "@/lib/api/client";
import type { CreateExampleInput, ExampleItem } from "./types";

export function fetchExamples() {
  return apiClient.get<ExampleItem[]>("/examples");
}

export function fetchExample(id: string) {
  return apiClient.get<ExampleItem>(`/examples/${id}`);
}

export function createExample(input: CreateExampleInput) {
  return apiClient.post<ExampleItem>("/examples", input);
}

export function updateExample(id: string, input: Partial<CreateExampleInput>) {
  return apiClient.patch<ExampleItem>(`/examples/${id}`, input);
}

export function deleteExample(id: string) {
  return apiClient.delete<void>(`/examples/${id}`);
}
