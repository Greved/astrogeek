export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  code: string;
};

export function problemDetails(title: string, status: number, code: string): ProblemDetails {
  return {
    type: `https://astrogeek.app/problems/${code.replaceAll("_", "-")}`,
    title,
    status,
    code,
  };
}
