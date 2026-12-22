import type { ComponentProps } from "react";

// Adapted from the shadcn/ui Card registry. See THIRD_PARTY_NOTICES.md.
export function Card(props: ComponentProps<"div">) {
  return <div data-slot="card" {...props} />;
}

export function CardHeader(props: ComponentProps<"div">) {
  return <div data-slot="card-header" {...props} />;
}

export function CardTitle(props: ComponentProps<"h2">) {
  return <h2 data-slot="card-title" {...props} />;
}

export function CardDescription(props: ComponentProps<"p">) {
  return <p data-slot="card-description" {...props} />;
}

export function CardContent(props: ComponentProps<"div">) {
  return <div data-slot="card-content" {...props} />;
}
