import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { SuperAdminGuard } from './super-admin.guard';
import { AuthService } from '../../auth/services/auth.service';

describe('SuperAdminGuard', () => {
  let guard: SuperAdminGuard;
  let authServiceMock: jasmine.SpyObj<AuthService>;
  let routerMock: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authServiceMock = jasmine.createSpyObj('AuthService', ['currentUser']);
    routerMock = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        SuperAdminGuard,
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    });

    guard = TestBed.inject(SuperAdminGuard);
  });

  it('should allow activation if user is super-admin', () => {
    authServiceMock.currentUser.and.returnValue({
      id: 1,
      firstname: 'Super',
      lastname: 'Admin',
      email: 'super@test.com',
      role: 'super-admin',
      secretQuestion: '',
      secretAnswer: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(guard.canActivate()).toBeTrue();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should prevent activation if user is admin but not super-admin', () => {
    authServiceMock.currentUser.and.returnValue({
      id: 2,
      firstname: 'Admin',
      lastname: 'User',
      email: 'admin@test.com',
      role: 'admin',
      secretQuestion: '',
      secretAnswer: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(guard.canActivate()).toBeFalse();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should prevent activation if user has no role', () => {
    authServiceMock.currentUser.and.returnValue({
      id: 3,
      firstname: 'Regular',
      lastname: 'User',
      email: 'user@test.com',
      secretQuestion: '',
      secretAnswer: '',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(guard.canActivate()).toBeFalse();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });

  it('should prevent activation if no user is logged in', () => {
    authServiceMock.currentUser.and.returnValue(null);

    expect(guard.canActivate()).toBeFalse();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  });
});
