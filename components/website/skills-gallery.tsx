import Image from "next/image";
import { skillRoles, type SkillRole } from "@/lib/content/skill-roles";
import { cn } from "@/lib/utils";

export function SkillsGallery({
  roles = skillRoles,
  className,
}: {
  roles?: readonly SkillRole[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {roles.map((role) => (
        <article
          key={role.slug}
          className="group overflow-hidden rounded-[18px] border border-[#d8dfe7] bg-white shadow-[0_1px_2px_rgba(10,22,40,0.04)]"
        >
          <div className="relative aspect-[4/3] overflow-hidden bg-[#e7effb]">
            <Image
              src={role.image}
              alt={`${role.name} at work`}
              fill
              className={cn(
                "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
                role.position ?? "object-center"
              )}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
          <div className="p-5">
            <h3 className="font-display text-[1.4rem] leading-snug text-[#0a1628]">{role.name}</h3>
            <p className="mt-1.5 text-[15px] leading-7 text-[#556175]">{role.description}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
