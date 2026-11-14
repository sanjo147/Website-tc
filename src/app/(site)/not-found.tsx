import { ButtonLink } from "@/components/shared/Button";
import { Container } from "@/components/shared/Container";
import { Notice } from "@/components/shared/Notice";

export default function NotFound() {
  return (
    <Container className="pb-24 pt-40">
      <Notice title="This path leads nowhere" action={<ButtonLink href="/resorts">Explore Resorts</ButtonLink>}>
        <p>The page you are looking for does not exist or is no longer available.</p>
      </Notice>
    </Container>
  );
}
