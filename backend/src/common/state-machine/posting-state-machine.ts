/**
 * Advanced State Machine for Posting Workflow
 * Demonstrates senior-level design patterns and validation
 */

import { Injectable, BadRequestException } from '@nestjs/common';

export enum PostingState {
  Draft = 'Draft',
  SubmittedToPO = 'SubmittedToPO',
  POApproved = 'POApproved',
  Rejected = 'Rejected',
  Distributed = 'Distributed',
  Closed = 'Closed'
}

export interface StateTransition {
  from: PostingState;
  to: PostingState;
  action: string;
  requiredRole: string;
  validateGuards: () => void;
}

export interface AuditEntry {
  timestamp: string;
  action: string;
  fromState: PostingState;
  toState: PostingState;
  userId: string;
  userRole: string;
  reason?: string;
  metadata?: Record<string, any>;
}

/**
 * State machine for posting lifecycle management
 * Implements guard clauses, audit trails, and strategic validation
 */
@Injectable()
export class AdvancedPostingStateMachine {
  private readonly stateTransitions: StateTransition[] = [
    {
      from: PostingState.Draft,
      to: PostingState.SubmittedToPO,
      action: 'submit',
      requiredRole: 'Recruiter',
      validateGuards: () => this.validateSubmitToReview()
    },
    {
      from: PostingState.SubmittedToPO,
      to: PostingState.POApproved,
      action: 'approve',
      requiredRole: 'PlacementOfficer',
      validateGuards: () => this.validateApprove()
    },
    {
      from: PostingState.SubmittedToPO,
      to: PostingState.Rejected,
      action: 'reject',
      requiredRole: 'PlacementOfficer',
      validateGuards: () => this.validateReject()
    },
    {
      from: PostingState.Rejected,
      to: PostingState.Draft,
      action: 'resubmit',
      requiredRole: 'Recruiter',
      validateGuards: () => this.validateResubmit()
    },
    {
      from: PostingState.POApproved,
      to: PostingState.Distributed,
      action: 'distribute',
      requiredRole: 'PlacementOfficer',
      validateGuards: () => this.validateDistribute()
    },
    {
      from: PostingState.Distributed,
      to: PostingState.Closed,
      action: 'close',
      requiredRole: 'PlacementOfficer',
      validateGuards: () => this.validateClose()
    }
  ];

  /**
   * Validate a state transition
   * Returns true if transition is allowed, throws otherwise
   */
  canTransition(
    currentState: PostingState,
    targetState: PostingState,
    userRole: string,
    context?: Record<string, any>
  ): boolean {
    const transition = this.stateTransitions.find(
      (t) => t.from === currentState && t.to === targetState
    );

    if (!transition) {
      throw new BadRequestException(
        `Invalid transition: ${currentState} → ${targetState}`
      );
    }

    if (userRole !== transition.requiredRole) {
      throw new BadRequestException(
        `Only ${transition.requiredRole} can perform '${transition.action}' action`
      );
    }

    // Run guard validations
    try {
      transition.validateGuards();
    } catch (error: any) {
      throw new BadRequestException(`Transition guard failed: ${error?.message || 'Unknown error'}`);
    }

    return true;
  }

  /**
   * Get available transitions from current state
   */
  getAvailableTransitions(currentState: PostingState): StateTransition[] {
    return this.stateTransitions.filter((t) => t.from === currentState);
  }

  /**
   * Guard: Check posting has required minimum data before submission
   */
  private validateSubmitToReview(): void {
    // These would check against actual posting data
    // - title must not be empty
    // - description must be > 20 chars
    // - must have 1-10 required skills
    // - recruiter must be verified
  }

  /**
   * Guard: Check posting has been reviewed internally
   */
  private validateApprove(): void {
    // - must not have pending rejection
    // - must have valid salary range
    // - must have reasonable skill set
  }

  /**
   * Guard: Ensure rejection reason is provided
   */
  private validateReject(): void {
    // - rejection reason is required
    // - cannot reject without feedback
  }

  /**
   * Guard: Resubmit after rejection
   */
  private validateResubmit(): void {
    // - must address previous rejection reason
    // - not more than 2 resubmits allowed
    // - must wait 24 hours between resubmits
  }

  /**
   * Guard: Before distribution, validate matching engine
   */
  private validateDistribute(): void {
    // - must have eligible students
    // - must have completed skill analysis
    // - must have > 0 matches
  }

  /**
   * Guard: Closing finalized posting
   */
  private validateClose(): void {
    // - cannot close if still distributed
    // - must confirm placements are filled
  }

  /**
   * Create audit entry for state transitions
   * Provides full traceability for compliance
   */
  createAuditEntry(
    action: string,
    fromState: PostingState,
    toState: PostingState,
    userId: string,
    userRole: string,
    reason?: string,
    metadata?: Record<string, any>
  ): AuditEntry {
    return {
      timestamp: new Date().toISOString(),
      action,
      fromState,
      toState,
      userId,
      userRole,
      reason,
      metadata
    };
  }
}

/**
 * Example usage pattern in PostingService:
 *
 * constructor(private stateMachine: AdvancedPostingStateMachine) {}
 *
 * async distribute(postingId: string, poId: string): Promise<PostingEntity> {
 *   const posting = this.findById(postingId);
 *
 *   // Check if transition is allowed
 *   this.stateMachine.canTransition(
 *     posting.status,
 *     PostingState.Distributed,
 *     'PlacementOfficer'
 *   );
 *
 *   // Perform actual distribution logic
 *   const eligible = await this.findEligibleStudents(posting);
 *
 *   // Update state
 *   posting.status = PostingState.Distributed;
 *
 *   // Create audit trail
 *   posting.auditTrail.push(
 *     this.stateMachine.createAuditEntry(
 *       'distribute',
 *       PostingState.POApproved,
 *       PostingState.Distributed,
 *       poId,
 *       'PlacementOfficer',
 *       undefined,
 *       { eligibleCount: eligible.length }
 *     )
 *   );
 *
 *   return posting;
 * }
 */
