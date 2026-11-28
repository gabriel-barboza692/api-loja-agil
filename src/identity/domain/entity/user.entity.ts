import { AggregateRoot } from '../../../shared/domain/entity/aggregate-root.js';
import { UniqueId } from '../../../shared/domain/vo/unique-id.value-object.js';
import { Role } from '../enum/role.js';
import { UserRegistered } from '../event/user-registered.event.js';
import { type PasswordVerifier } from '../port/password-verifier.js';
import { Email } from '../value-object/email.value-object.js';
import { Name } from '../value-object/name.value-object.js';
import { PasswordHash } from '../value-object/password-hash.value-object.js';
import { type Password } from '../value-object/password.value-object.js';

type UserProps = {
  name: Name;
  email: Email;
  passwordHash: PasswordHash;
  role: Role;
};

export type RegisterUserProps = Omit<UserProps, 'role'>;

export type UserSnapshot = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
};

export class User extends AggregateRoot {
  private constructor(
    id: UniqueId,
    private props: UserProps,
  ) {
    super(id);
  }

  static register(props: RegisterUserProps): User {
    const user = new User(UniqueId.create(), { ...props, role: Role.CUSTOMER });
    user.record(new UserRegistered(user.id.toString(), user.props.email.toString()));
    return user;
  }

  static restore(snapshot: UserSnapshot): User {
    return new User(UniqueId.from(snapshot.id), {
      name: Name.create(snapshot.name),
      email: Email.create(snapshot.email),
      passwordHash: PasswordHash.fromHash(snapshot.passwordHash),
      role: snapshot.role,
    });
  }

  rename(name: Name): void {
    this.props = { ...this.props, name: name };
  }

  changeEmail(email: Email): void {
    this.props = { ...this.props, email };
  }

  changePassword(passwordHash: PasswordHash) {
    this.props = { ...this.props, passwordHash };
  }

  hasEmail(email: Email): boolean {
    return this.props.email.equals(email);
  }

  authenticate(password: Password, verifier: PasswordVerifier): Promise<boolean> {
    return verifier.verify(password, this.props.passwordHash);
  }

  toSnapshot(): UserSnapshot {
    return {
      id: this.id.toString(),
      email: this.props.email.toString(),
      name: this.props.name.toString(),
      passwordHash: this.props.passwordHash.toString(),
      role: this.props.role,
    };
  }
}
