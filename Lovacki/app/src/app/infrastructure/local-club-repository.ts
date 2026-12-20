import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ClubSnapshot, Member, StandCatalog, findClubMember } from '../domain';
import { hashPassword, randomSalt } from '../core/crypto';
import { AuthSession, ClubRepository, Unsubscribe } from '../application/ports';

const STORE_KEY = 'ld-patka-club-state';

@Injectable({ providedIn: 'root' })
export class LocalClubRepository implements ClubRepository {
  private readonly http = inject(HttpClient);

  async loadCatalog(): Promise<StandCatalog> {
    return firstValueFrom(this.http.get<StandCatalog>('stands.json'));
  }

  async loadSnapshot(): Promise<ClubSnapshot> {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? (JSON.parse(raw) as ClubSnapshot) : {};
    } catch {
      return {};
    }
  }

  async saveSnapshot(snapshot: ClubSnapshot): Promise<void> {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(snapshot));
    } catch {
      // Private browsing / blocked storage must not crash the app.
    }
  }

  watchLive(onChange: Parameters<NonNullable<ClubRepository['watchLive']>>[0]): Unsubscribe {
    const handler = (event: StorageEvent) => {
      if (event.key !== STORE_KEY || !event.newValue) {
        return;
      }
      try {
        const snap = JSON.parse(event.newValue) as ClubSnapshot;
        onChange({
          occupancies: snap.occupancies,
          sightings: snap.sightings,
          claimEvents: snap.claimEvents,
          duckSignups: snap.duckSignups,
          users: snap.users,
          customStands: snap.customStands,
          removedStandIds: snap.removedStandIds,
        });
      } catch {
        // Ignore a corrupt snapshot from another tab.
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }
}

@Injectable({ providedIn: 'root' })
export class LocalAuthSession implements AuthSession {
  async findMember(
    firstName: string,
    lastName: string,
    licenseNumber: string,
    members: Member[],
  ): Promise<Member | null> {
    return findClubMember(members, firstName, lastName, licenseNumber);
  }

  hasPassword(member: Member): boolean {
    return Boolean(member.passwordHash && member.passwordSalt);
  }

  async setPassword(member: Member, password: string): Promise<Member> {
    const salt = randomSalt();
    return {
      ...member,
      passwordSalt: salt,
      passwordHash: await hashPassword(password, salt),
      activated: true,
    };
  }

  async login(member: Member, password: string): Promise<Member> {
    if (!member.passwordHash || !member.passwordSalt) {
      throw new Error('bad-login');
    }
    if (member.passwordHash !== (await hashPassword(password, member.passwordSalt))) {
      throw new Error('bad-login');
    }
    return member;
  }

  async logout(): Promise<void> {
    return;
  }
}
