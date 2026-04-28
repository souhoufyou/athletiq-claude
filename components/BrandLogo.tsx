import Image from "next/image";

type BrandLogoProps = {
  className?: string;
  priority?: boolean;
  variant?: "icon" | "wordmark";
};

export function BrandLogo({ className = "", priority = false, variant = "icon" }: BrandLogoProps) {
  if (variant === "wordmark") {
    return (
      <Image
        alt="AthletIQ IA"
        className={className}
        height={96}
        priority={priority}
        src="/brand/athletiq-wordmark.png"
        width={480}
      />
    );
  }

  return (
    <Image
      alt="AthletIQ IA"
      className={className}
      height={96}
      priority={priority}
      src="/brand/athletiq-icon.png"
      width={96}
    />
  );
}
