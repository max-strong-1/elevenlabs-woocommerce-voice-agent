"""
Command Queue
Manages client-side commands that need to be executed in the browser.
"""

from datetime import datetime, timedelta
from typing import List, Dict, Optional
import logging

logger = logging.getLogger(__name__)


class CommandQueue:
    """In-memory queue for client-side commands"""

    def __init__(self, ttl_minutes: int = 5):
        """
        Initialize command queue.

        Args:
            ttl_minutes: Time-to-live for commands in minutes
        """
        self.commands = {}  # call_id -> [commands]
        self.ttl = timedelta(minutes=ttl_minutes)

    def add_command(self, call_id: str, command: Dict) -> None:
        """
        Add a command to the queue for a specific call.

        Args:
            call_id: ElevenLabs call ID
            command: Command dictionary (type, payload, etc.)
        """
        if call_id not in self.commands:
            self.commands[call_id] = []

        # Add timestamp for TTL
        command['_queued_at'] = datetime.now()

        self.commands[call_id].append(command)
        logger.info(f"Queued command for {call_id}: {command.get('type')}")

    def get_commands(self, call_id: str, clear: bool = True) -> List[Dict]:
        """
        Retrieve commands for a call ID.

        Args:
            call_id: ElevenLabs call ID
            clear: Whether to clear commands after retrieving

        Returns:
            List of command dictionaries
        """
        commands = self.commands.get(call_id, [])

        if clear and call_id in self.commands:
            del self.commands[call_id]
            logger.info(f"Retrieved and cleared {len(commands)} commands for {call_id}")
        else:
            logger.info(f"Retrieved {len(commands)} commands for {call_id}")

        # Remove timestamp before returning
        for cmd in commands:
            cmd.pop('_queued_at', None)

        return commands

    def cleanup_expired(self) -> int:
        """
        Remove expired commands from queue.

        Returns:
            Number of call IDs cleaned up
        """
        now = datetime.now()
        expired_calls = []

        for call_id, commands in self.commands.items():
            # Check if all commands are expired
            if all(
                now - cmd.get('_queued_at', now) > self.ttl
                for cmd in commands
            ):
                expired_calls.append(call_id)

        for call_id in expired_calls:
            del self.commands[call_id]

        if expired_calls:
            logger.info(f"Cleaned up {len(expired_calls)} expired call queues")

        return len(expired_calls)

    def get_queue_size(self) -> int:
        """Get total number of active call queues"""
        return len(self.commands)


# Singleton instance
_command_queue = None

def get_command_queue() -> CommandQueue:
    """Get or create CommandQueue instance"""
    global _command_queue
    if _command_queue is None:
        _command_queue = CommandQueue()
    return _command_queue
